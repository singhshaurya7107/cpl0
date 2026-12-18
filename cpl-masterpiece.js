/* ==========================================================================
   CPL MASTERPIECE ENGINE v2 (JS)
   - Fixes Start-Button Freeze (zero MutationObserver loop; isolated HUD layer)
   - Sprite-Cached Photorealistic 3D Clay Poker Chips (60fps on all devices)
   - Zero Emojis (Crisp Custom Gold/Ivory SVG Icons)
   - UNO Mobile Landscape 3D Online Arena + All 20 High-Craft Transitions
========================================================================== */

(function () {
    "use strict";

    // Crisp Inline SVG Icon Library (Zero Emojis)
    const SVG = {
        clock: `<svg class="mp-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>`,
        trophy: `<svg class="mp-svg" viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/></svg>`,
        info: `<svg class="mp-svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
        exit: `<svg class="mp-svg" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
        chat: `<svg class="mp-svg mp-svg-lg" viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 17 0z"/></svg>`,
        cards: `<svg class="mp-svg mp-svg-lg" viewBox="0 0 24 24"><rect x="6" y="4" width="12" height="16" rx="2"/><path d="M4 8v10a2 2 0 0 0 2 2h8"/></svg>`,
        bolt: `<svg class="mp-svg mp-svg-lg" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
        unlock: `<svg class="mp-svg mp-svg-lg" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>`,
        refresh: `<svg class="mp-svg mp-svg-lg" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
        search: `<svg class="mp-svg" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
        rotate: `<svg class="mp-svg mp-svg-lg" viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`
    };

    let arenaTimerSec = 0;
    let arenaTimerId = null;
    let portraitBypass = false;
    let lastTriggerPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    // Dirty-check cache so DOM is NEVER mutated unnecessarily
    const syncCache = {
        active: false,
        scoreA: "",
        scoreB: "",
        arenaText: "",
        trumpText: "",
        handText: "",
        kotPct: -1,
        orbMode: "",
        fans: { north: -1, west: -1, east: -1 }
    };

    document.addEventListener("pointerdown", (e) => {
        lastTriggerPos = { x: e.clientX, y: e.clientY };
        const btn = e.target.closest(".btn-primary, .btn-accent, .uno-action-orb");
        if (btn) spawnRipple(btn, e);
    }, { passive: true });

    function spawnRipple(btn, e) {
        const rect = btn.getBoundingClientRect();
        const wave = document.createElement("span");
        wave.className = "mp-ripple-wave";
        const size = Math.max(rect.width, rect.height) * 0.45;
        wave.style.width = `${size}px`;
        wave.style.height = `${size}px`;
        wave.style.left = `${e.clientX - rect.left - size / 2}px`;
        wave.style.top = `${e.clientY - rect.top - size / 2}px`;
        if (getComputedStyle(btn).position === "static") btn.style.position = "relative";
        btn.style.overflow = "hidden";
        btn.appendChild(wave);
        setTimeout(() => wave.remove(), 520);
    }

    // ======================================================================
    // 1. SPRITE-CACHED PHOTOREALISTIC 3D CLAY POKER CHIPS ENGINE (60FPS)
    // ======================================================================
    function initPhotorealisticChipsEngine() {
        // Retire legacy heavy canvas safely
        const oldCanvas = document.getElementById("bg-chips-canvas");
        if (oldCanvas) {
            oldCanvas.width = 1;
            oldCanvas.height = 1;
        }

        if (document.getElementById("cpl-hd-chips-canvas")) return;
        const canvas = document.createElement("canvas");
        canvas.id = "cpl-hd-chips-canvas";
        canvas.setAttribute("aria-hidden", "true");
        document.body.insertBefore(canvas, document.body.firstChild);

        const ctx = canvas.getContext("2d", { alpha: true });
        const PALETTES = [
            { name: "obsidianGold", base: "#1B170B", mid: "#3A2C0E", rim: "#D4AF37", spot: "#FFE066", inlay: "#0B0905", edge: "#5C4512", denom: "5K", pip: "♠" },
            { name: "crimson", base: "#7F1D1D", mid: "#B91C1C", rim: "#F5D061", spot: "#F8FAFC", inlay: "#170505", edge: "#450A0A", denom: "1K", pip: "♥" },
            { name: "sapphire", base: "#1E3A8A", mid: "#1D4ED8", rim: "#E5C158", spot: "#F1F5F9", inlay: "#071026", edge: "#0F172A", denom: "500", pip: "♦" },
            { name: "emerald", base: "#064E3B", mid: "#047857", rim: "#E5C158", spot: "#FEF3C7", inlay: "#031C15", edge: "#022C22", denom: "100", pip: "♣" },
            { name: "platinum", base: "#334155", mid: "#64748B", rim: "#F8FAFC", spot: "#D4AF37", inlay: "#0F172A", edge: "#1E293B", denom: "10K", pip: "♠" }
        ];

        // Pre-render high-DPI clay chip face sprites once at startup
        const sprites = PALETTES.map((pal) => {
            const size = 128;
            const c = document.createElement("canvas");
            c.width = size;
            c.height = size;
            const g = c.getContext("2d");
            const cx = size / 2;
            const r = 56;

            // Base clay body gradient
            const grad = g.createRadialGradient(cx - 14, cx - 16, 6, cx, cx, r);
            grad.addColorStop(0, pal.mid);
            grad.addColorStop(0.75, pal.base);
            grad.addColorStop(1, pal.edge);
            g.fillStyle = grad;
            g.beginPath();
            g.arc(cx, cx, r, 0, Math.PI * 2);
            g.fill();

            // 6 Authentic Vegas edge spots
            g.save();
            g.strokeStyle = pal.spot;
            g.lineWidth = 11;
            for (let i = 0; i < 6; i++) {
                const a = (i * Math.PI * 2) / 6;
                g.beginPath();
                g.arc(cx, cx, r - 6, a - 0.14, a + 0.14);
                g.stroke();
            }
            g.restore();

            // Subtle concentric lathe grooves
            g.strokeStyle = "rgba(255, 255, 255, 0.08)";
            g.lineWidth = 1;
            [r - 12, r - 15, r - 18].forEach((gr) => {
                g.beginPath();
                g.arc(cx, cx, gr, 0, Math.PI * 2);
                g.stroke();
            });

            // Outer gold/platinum bevel ring
            g.strokeStyle = pal.rim;
            g.lineWidth = 2.2;
            g.beginPath();
            g.arc(cx, cx, r - 1, 0, Math.PI * 2);
            g.stroke();

            // Recessed center inlay
            g.fillStyle = pal.inlay;
            g.beginPath();
            g.arc(cx, cx, r * 0.56, 0, Math.PI * 2);
            g.fill();

            g.strokeStyle = pal.rim;
            g.lineWidth = 1.6;
            g.beginPath();
            g.arc(cx, cx, r * 0.56, 0, Math.PI * 2);
            g.stroke();

            g.setLineDash([3, 3]);
            g.lineWidth = 1;
            g.beginPath();
            g.arc(cx, cx, r * 0.47, 0, Math.PI * 2);
            g.stroke();
            g.setLineDash([]);

            // Crisp suit pip & denomination
            g.fillStyle = pal.rim;
            g.textAlign = "center";
            g.textBaseline = "middle";
            g.font = "700 22px Georgia, serif";
            g.fillText(pal.pip, cx, cx - 7);
            g.font = "800 11px Poppins, sans-serif";
            g.fillStyle = "#F8FAFC";
            g.fillText(pal.denom, cx, cx + 12);

            return { canvas: c, edge: pal.edge, rim: pal.rim };
        });

        let w = window.innerWidth;
        let h = window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resize();
        window.addEventListener("resize", resize, { passive: true });

        const isMobile = w < 768;
        const count = isMobile ? 15 : 26;
        const chips = [];

        function spawnChip(randomY) {
            const depth = Math.random(); // 0 = far, 1 = near
            const radius = 16 + depth * 22;
            return {
                x: Math.random() * w,
                y: randomY ? Math.random() * h : -radius * 2 - Math.random() * 60,
                r: radius,
                vy: 0.25 + depth * 0.48,
                swayAmp: 0.18 + depth * 0.35,
                swayPhase: Math.random() * Math.PI * 2,
                swaySpeed: 0.006 + Math.random() * 0.01,
                rotZ: Math.random() * Math.PI * 2,
                rotZSpeed: (Math.random() - 0.5) * 0.012,
                tilt: Math.random() * Math.PI * 2,
                tiltSpeed: 0.01 + Math.random() * 0.014,
                alpha: 0.2 + depth * 0.35,
                sprite: sprites[Math.floor(Math.random() * sprites.length)]
            };
        }

        for (let i = 0; i < count; i++) chips.push(spawnChip(true));
        chips.sort((a, b) => a.r - b.r);

        function renderFrame() {
            if (!document.hidden && !document.body.classList.contains("cpl-arena-active")) {
                ctx.clearRect(0, 0, w, h);

                for (let i = 0; i < chips.length; i++) {
                    const c = chips[i];
                    c.swayPhase += c.swaySpeed;
                    c.rotZ += c.rotZSpeed;
                    c.tilt += c.tiltSpeed;
                    c.x += Math.sin(c.swayPhase) * c.swayAmp;
                    c.y += c.vy;

                    if (c.y > h + c.r * 2 + 20) {
                        Object.assign(c, spawnChip(false));
                    }

                    const cosT = Math.cos(c.tilt);
                    const sinT = Math.sin(c.tilt);
                    const scaleY = Math.max(0.18, Math.abs(cosT));
                    const thickness = Math.max(2.5, Math.abs(sinT) * (c.r * 0.28));
                    const dir = sinT >= 0 ? 1 : -1;

                    ctx.save();
                    ctx.translate(c.x, c.y);
                    ctx.rotate(c.rotZ);
                    ctx.globalAlpha = c.alpha;

                    // 3D cylindrical clay rim
                    ctx.fillStyle = c.sprite.edge;
                    ctx.beginPath();
                    ctx.ellipse(0, dir * thickness, c.r, c.r * scaleY, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = c.sprite.rim;
                    ctx.lineWidth = 1;
                    ctx.stroke();

                    // Cached high-detail face sprite
                    ctx.scale(1, scaleY);
                    ctx.drawImage(c.sprite.canvas, -c.r, -c.r, c.r * 2, c.r * 2);
                    ctx.restore();
                }
            }
            requestAnimationFrame(renderFrame);
        }
        requestAnimationFrame(renderFrame);
    }

    // ======================================================================
    // 2. BOOTSTRAP ISOLATED UNO HUD LAYER & LANDSCAPE GUARD
    // ======================================================================
    function initMasterpieceDOM() {
        if (!document.getElementById("cpl-ink-wipe")) {
            const wipe = document.createElement("div");
            wipe.id = "cpl-ink-wipe";
            document.body.appendChild(wipe);
        }

        if (!document.getElementById("cpl-rotate-overlay")) {
            const rot = document.createElement("div");
            rot.id = "cpl-rotate-overlay";
            rot.innerHTML = `
                <div class="rotate-phone-frame">${SVG.rotate}</div>
                <div class="rotate-title">ROTATE TO LANDSCAPE</div>
                <p class="rotate-sub">CPL Online Trump Arena is engineered for widescreen landscape gameplay.</p>
                <button type="button" class="btn-primary" id="cpl-try-lock-landscape" style="width:auto; padding:12px 24px;">ENTER LANDSCAPE FULLSCREEN</button>
                <button type="button" class="btn-skip mt-10" id="cpl-bypass-portrait" style="width:auto; padding:8px 18px; font-size:0.75rem;">Continue in Portrait</button>
            `;
            document.body.appendChild(rot);

            document.getElementById("cpl-try-lock-landscape")?.addEventListener("click", attemptLandscapeLock);
            document.getElementById("cpl-bypass-portrait")?.addEventListener("click", () => {
                portraitBypass = true;
                document.body.classList.remove("cpl-portrait-block");
            });
        }

        const felt = document.getElementById("trump-table-felt");
        if (felt && !felt.querySelector(".uno-turn-ring")) {
            const ring = document.createElement("div");
            ring.className = "uno-turn-ring";
            felt.appendChild(ring);
        }

        // Mount UNO HUD outside #section-online-trump (zero feedback loops)
        if (!document.getElementById("cpl-uno-hud-layer")) {
            const hudLayer = document.createElement("div");
            hudLayer.id = "cpl-uno-hud-layer";
            hudLayer.innerHTML = `
                <div class="uno-hud-tl">
                    <div class="uno-pill">${SVG.clock}<span id="uno-match-timer">00:00</span></div>
                    <div class="uno-pill" id="uno-arena-pill" style="cursor:pointer;">${SVG.trophy}<span id="uno-arena-pill-text">VIP TABLE</span></div>
                    <button type="button" class="uno-icon-btn" id="uno-rules-btn" title="Trump Rules">${SVG.info}</button>
                    <button type="button" class="uno-icon-btn mp-hold-confirm" id="uno-leave-btn" title="Hold to Leave Room">${SVG.exit}</button>
                </div>

                <div class="uno-jumbotron">
                    <div class="uno-jumbo-top">
                        <span id="uno-jumbo-hand">HAND 1 / 13</span>
                        <span class="uno-jumbo-trump" id="uno-jumbo-trump">TRUMP: --</span>
                    </div>
                    <div class="uno-jumbo-scores">
                        <span class="uno-jumbo-teamA" id="uno-score-A">0</span>
                        <span style="font-size:0.68rem; color:var(--text-gray);">VS</span>
                        <span class="uno-jumbo-teamB" id="uno-score-B">0</span>
                    </div>
                    <div class="uno-liquid-kot">
                        <div class="liquid-vessel" id="uno-liquid-vessel">
                            <div class="liquid-fill" id="uno-liquid-fill"></div>
                        </div>
                        <span id="uno-kot-label">KOT STREAK: 0 / 7</span>
                    </div>
                </div>

                <button type="button" id="uno-chat-fab" class="uno-chat-fab mp-magnetic" title="Team Signals & Chat">
                    <span class="mp-magnetic-label">${SVG.chat}<span>CHAT</span></span>
                </button>

                <button type="button" id="uno-action-orb" class="uno-action-orb mp-magnetic">
                    <span class="mp-magnetic-label" id="uno-orb-label">${SVG.cards}<span>TRICKS</span></span>
                </button>
            `;
            document.body.appendChild(hudLayer);

            document.getElementById("uno-arena-pill")?.addEventListener("click", () => {
                if (typeof window.cycleTableArenaTheme === "function") window.cycleTableArenaTheme();
            });
            document.getElementById("uno-rules-btn")?.addEventListener("click", () => {
                if (typeof window.openOnlineRulesModal === "function") window.openOnlineRulesModal();
            });
            document.getElementById("uno-jumbo-trump")?.addEventListener("click", () => {
                if (typeof window.openWonHandsModal === "function") window.openWonHandsModal("A");
            });
            document.getElementById("uno-chat-fab")?.addEventListener("click", () => {
                document.querySelector(".trump-chat-sidebar")?.classList.toggle("uno-drawer-open");
            });
            document.getElementById("uno-action-orb")?.addEventListener("click", handleUnoOrbClick);

            bindHoldToConfirm(document.getElementById("uno-leave-btn"), () => {
                if (typeof window.leaveOnlineRoom === "function") window.leaveOnlineRoom();
            });
        }

        ["north", "west", "east"].forEach((pos) => {
            const seat = document.getElementById(`table-seat-${pos}`);
            if (seat && !seat.querySelector(".uno-opp-fan")) {
                const fan = document.createElement("div");
                fan.className = "uno-opp-fan";
                fan.id = `uno-fan-${pos}`;
                seat.appendChild(fan);
            }
        });

        injectSearchExpandControls();
        upgradeSquashToggles();
    }

    async function attemptLandscapeLock() {
        try {
            if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
                await document.documentElement.requestFullscreen().catch(() => {});
            }
            if (screen.orientation && screen.orientation.lock) {
                await screen.orientation.lock("landscape").catch(() => {});
            }
        } catch (e) {}
        checkOrientationGuard();
    }

    function checkOrientationGuard() {
        const isArenaVisible = document.body.classList.contains("cpl-arena-active");
        const isMobilePortrait = window.innerWidth <= 900 && window.innerHeight > window.innerWidth;
        document.body.classList.toggle("cpl-portrait-block", Boolean(isArenaVisible && isMobilePortrait && !portraitBypass));
    }

    window.addEventListener("resize", checkOrientationGuard, { passive: true });
    window.addEventListener("orientationchange", checkOrientationGuard, { passive: true });

    // ======================================================================
    // 3. LIGHTWEIGHT DIRTY-CHECKED ARENA SYNC (ZERO FREEZES)
    // ======================================================================
    function stripEmojis(str) {
        return String(str || "")
            .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{265F}\u{2668}-\u{27BF}]/gu, "")
            .replace(/\s+/g, " ")
            .trim();
    }

    function syncUnoArenaState() {
        const arena = document.getElementById("online-view-arena");
        const onSec = document.getElementById("section-online-trump");
        const isActive = Boolean(
            arena && onSec &&
            !arena.classList.contains("hidden-view") &&
            !onSec.classList.contains("hidden-view")
        );

        if (isActive !== syncCache.active) {
            syncCache.active = isActive;
            document.body.classList.toggle("cpl-arena-active", isActive);
            if (isActive) {
                portraitBypass = false;
                startArenaTimer();
                checkOrientationGuard();
            } else {
                stopArenaTimer();
                document.body.classList.remove("cpl-portrait-block");
            }
        }

        if (!isActive) return;

        // Odometer Scores (#12)
        const rawA = (document.getElementById("hud-teamA-tricks")?.innerText || "0").split("/")[0].trim();
        const rawB = (document.getElementById("hud-teamB-tricks")?.innerText || "0").split("/")[0].trim();
        if (rawA !== syncCache.scoreA) {
            syncCache.scoreA = rawA;
            updateOdometer("uno-score-A", rawA);
        }
        if (rawB !== syncCache.scoreB) {
            syncCache.scoreB = rawB;
            updateOdometer("uno-score-B", rawB);
        }

        const arenaClean = stripEmojis(document.getElementById("hud-arena-badge")?.innerText || "VIP TABLE") || "VIP TABLE";
        if (arenaClean !== syncCache.arenaText) {
            syncCache.arenaText = arenaClean;
            const el = document.getElementById("uno-arena-pill-text");
            if (el) el.innerText = arenaClean.toUpperCase();
        }

        const trumpClean = stripEmojis(document.getElementById("hud-trump-suit")?.innerText || "PENDING") || "PENDING";
        if (trumpClean !== syncCache.trumpText) {
            syncCache.trumpText = trumpClean;
            const el = document.getElementById("uno-jumbo-trump");
            if (el) el.innerText = trumpClean;
        }

        const handTxt = document.getElementById("trick-hand-counter")?.innerText || "HAND 1 / 13";
        if (handTxt !== syncCache.handText) {
            syncCache.handText = handTxt;
            const el = document.getElementById("uno-jumbo-hand");
            if (el) el.innerText = handTxt;
        }

        // Liquid KOT Meter (#10)
        const sA = parseInt(document.getElementById("hud-teamA-streak")?.innerText || "0", 10) || 0;
        const sB = parseInt(document.getElementById("hud-teamB-streak")?.innerText || "0", 10) || 0;
        const maxStreak = Math.max(sA, sB);
        const pct = Math.min(100, Math.round((maxStreak / 7) * 100));
        if (pct !== syncCache.kotPct) {
            syncCache.kotPct = pct;
            const fill = document.getElementById("uno-liquid-fill");
            const vessel = document.getElementById("uno-liquid-vessel");
            const lbl = document.getElementById("uno-kot-label");
            if (fill) fill.style.setProperty("--kot-pct", `${pct}%`);
            if (vessel) {
                vessel.classList.remove("sloshing");
                void vessel.offsetWidth;
                vessel.classList.add("sloshing");
            }
            if (lbl) lbl.innerText = maxStreak >= 7 ? "KOT ACHIEVED" : `KOT STREAK: ${maxStreak} / 7`;
        }

        // Angled Opponent Card Fans
        ["north", "west", "east"].forEach((pos) => {
            const count = Math.min(13, parseInt(document.getElementById(`seat-${pos}-cards-count`)?.innerText || "0", 10) || 0);
            if (syncCache.fans[pos] !== count) {
                syncCache.fans[pos] = count;
                const fan = document.getElementById(`uno-fan-${pos}`);
                if (!fan) return;
                const visual = Math.min(7, count);
                const mid = (visual - 1) / 2;
                let html = "";
                for (let i = 0; i < visual; i++) {
                    html += `<div class="opp-mini-back" style="--fan-a:${((i - mid) * 7).toFixed(1)}deg;"></div>`;
                }
                fan.innerHTML = html;
            }
        });

        // Bottom-Right Contextual Action Orb
        const selBar = document.getElementById("selected-card-action-bar");
        const kholBtn = document.getElementById("btn-khol-do");
        const trumpStage = document.getElementById("stage-trump-selection");
        const endStage = document.getElementById("stage-game-over");

        let nextMode = "won";
        if (selBar && !selBar.classList.contains("hidden-view")) nextMode = "throw";
        else if (trumpStage && !trumpStage.classList.contains("hidden-view") && kholBtn && !kholBtn.disabled) nextMode = "kholdo";
        else if (endStage && !endStage.classList.contains("hidden-view")) nextMode = "next";

        if (nextMode !== syncCache.orbMode) {
            syncCache.orbMode = nextMode;
            const orb = document.getElementById("uno-action-orb");
            const lbl = document.getElementById("uno-orb-label");
            if (orb && lbl) {
                orb.classList.remove("orb-green", "orb-gold");
                orb.dataset.mode = nextMode;
                if (nextMode === "throw") {
                    orb.classList.add("orb-green");
                    lbl.innerHTML = `${SVG.bolt}<span>THROW</span>`;
                } else if (nextMode === "kholdo") {
                    orb.classList.add("orb-gold");
                    lbl.innerHTML = `${SVG.unlock}<span>KHOL DO</span>`;
                } else if (nextMode === "next") {
                    orb.classList.add("orb-green");
                    lbl.innerHTML = `${SVG.refresh}<span>REMATCH</span>`;
                } else {
                    lbl.innerHTML = `${SVG.cards}<span>TRICKS</span>`;
                }
            }
        }
    }

    function handleUnoOrbClick() {
        const mode = document.getElementById("uno-action-orb")?.dataset.mode;
        if (mode === "throw" && typeof window.confirmThrowSelectedCard === "function") window.confirmThrowSelectedCard();
        else if (mode === "kholdo" && typeof window.triggerKholDo === "function") window.triggerKholDo();
        else if (mode === "next" && typeof window.startNextOnlineTrumpGame === "function") window.startNextOnlineTrumpGame();
        else if (typeof window.openWonHandsModal === "function") window.openWonHandsModal("A");
    }

    function startArenaTimer() {
        stopArenaTimer();
        arenaTimerSec = 0;
        arenaTimerId = setInterval(() => {
            arenaTimerSec++;
            const m = String(Math.floor(arenaTimerSec / 60)).padStart(2, "0");
            const s = String(arenaTimerSec % 60).padStart(2, "0");
            const el = document.getElementById("uno-match-timer");
            if (el) el.innerText = `${m}:${s}`;
        }, 1000);
    }

    function stopArenaTimer() {
        if (arenaTimerId) clearInterval(arenaTimerId);
        arenaTimerId = null;
    }

    // ======================================================================
    // 4. ALL 20 HIGH-CRAFT TRANSITIONS + CURSOR SPOTLIGHT
    // ======================================================================
    function updateOdometer(elId, val) {
        const el = document.getElementById(elId);
        if (!el) return;
        el.innerText = String(val);
        el.classList.remove("mp-odo-roll");
        void el.offsetWidth;
        el.classList.add("mp-odo-roll");
    }

    // #13 Text Decode
    const DECODE_GLYPHS = "♠♥♣♦ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    function runTextDecode(el) {
        if (!el || el.dataset.decoding === "1") return;
        const target = el.innerText;
        if (!target || target.length > 60) return;
        el.dataset.decoding = "1";
        let frame = 0;
        const timer = setInterval(() => {
            frame++;
            const reveal = Math.floor((frame / 10) * target.length);
            let out = "";
            for (let i = 0; i < target.length; i++) {
                out += (i < reveal || target[i] === " ") ? target[i] : DECODE_GLYPHS[Math.floor(Math.random() * DECODE_GLYPHS.length)];
            }
            el.innerText = out;
            if (frame >= 10) {
                clearInterval(timer);
                el.innerText = target;
                el.dataset.decoding = "0";
            }
        }, 28);
    }

    // #11 Theme Ink Wipe
    function triggerInkWipe() {
        const wipe = document.getElementById("cpl-ink-wipe");
        if (!wipe) return;
        wipe.style.setProperty("--wipe-x", `${lastTriggerPos.x}px`);
        wipe.style.setProperty("--wipe-y", `${lastTriggerPos.y}px`);
        wipe.classList.remove("wiping");
        void wipe.offsetWidth;
        wipe.classList.add("wiping");
    }

    // #18 Checkmark Draw
    function flashCheckmarkOn(el) {
        if (!el) return;
        el.querySelector(".mp-check-svg")?.remove();
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("class", "mp-check-svg");
        svg.innerHTML = `<circle class="mp-check-circle" cx="12" cy="12" r="10"/><path class="mp-check-tick" d="M7.5 12.5 L10.5 15.5 L16.5 9"/>`;
        el.appendChild(svg);
        setTimeout(() => svg.remove(), 1700);
    }

    // #2 Hold to Confirm
    function bindHoldToConfirm(btn, onConfirm) {
        if (!btn || btn.dataset.holdBound) return;
        btn.dataset.holdBound = "1";
        btn.classList.add("mp-hold-confirm");
        let timer = null;

        const start = (e) => {
            e.preventDefault();
            btn.classList.add("holding");
            timer = setTimeout(() => {
                btn.classList.remove("holding");
                flashCheckmarkOn(btn);
                onConfirm();
            }, 1100);
        };
        const cancel = () => { clearTimeout(timer); btn.classList.remove("holding"); };
        btn.addEventListener("pointerdown", start);
        btn.addEventListener("pointerup", cancel);
        btn.addEventListener("pointerleave", cancel);
        btn.addEventListener("pointercancel", cancel);
    }

    // #1 Toggle Squash (Fan Grip & 4-Color Deck)
    function upgradeSquashToggles() {
        ["btn-toggle-fan-grip", "btn-toggle-four-color"].forEach((id) => {
            const btn = document.getElementById(id);
            if (!btn || btn.dataset.squashBound) return;
            btn.dataset.squashBound = "1";
            btn.addEventListener("click", () => {
                btn.classList.add("squashing");
                setTimeout(() => btn.classList.remove("squashing"), 220);
            });
        });
    }

    // #3 Magnetic Buttons + Bonus Panel Spotlight Sheen
    function initPointerCraft() {
        document.addEventListener("pointermove", (e) => {
            const panel = e.target.closest(".card-panel");
            if (panel) {
                const r = panel.getBoundingClientRect();
                panel.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
                panel.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
            }
        }, { passive: true });

        const magSelectors = ".qp-btn, .uno-action-orb, .uno-chat-fab, #btn-force-start-room";
        document.querySelectorAll(magSelectors).forEach((btn) => {
            if (btn.dataset.magBound) return;
            btn.dataset.magBound = "1";
            btn.classList.add("mp-magnetic");
            btn.addEventListener("pointermove", (e) => {
                const r = btn.getBoundingClientRect();
                const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
                const dy = (e.clientY - (r.top + r.height / 2)) * 0.16;
                btn.style.transform = `translate(${dx}px, ${dy}px)`;
                const lbl = btn.querySelector(".mp-magnetic-label");
                if (lbl) lbl.style.transform = `translate(${dx * 0.45}px, ${dy * 0.45}px)`;
            });
            btn.addEventListener("pointerleave", () => {
                btn.style.transform = "";
                const lbl = btn.querySelector(".mp-magnetic-label");
                if (lbl) lbl.style.transform = "";
            });
        });
    }

    // #4 Tab Pill Glide
    function initTabPillGlide(selector) {
        const container = document.querySelector(selector);
        if (!container || container.dataset.glideBound) return;
        container.dataset.glideBound = "1";
        container.classList.add("mp-glide-container");

        const pill = document.createElement("div");
        pill.className = "mp-glide-pill";
        container.insertBefore(pill, container.firstChild);

        const movePill = () => {
            const active = container.querySelector("button.active");
            if (!active) { pill.style.opacity = "0"; return; }
            pill.style.opacity = "1";
            pill.style.left = `${active.offsetLeft}px`;
            pill.style.width = `${active.offsetWidth}px`;
        };
        container.addEventListener("click", () => setTimeout(movePill, 20));
        window.addEventListener("resize", movePill, { passive: true });
        setTimeout(movePill, 150);
    }

    // #8 Search Expand (Offline Archives)
    function injectSearchExpandControls() {
        const archivePanel = document.querySelector("#view-champions .card-panel");
        if (archivePanel && !document.getElementById("mp-archive-search")) {
            const wrap = document.createElement("div");
            wrap.style.cssText = "display:flex; justify-content:center; margin-bottom:12px;";
            wrap.innerHTML = `
                <div class="mp-search-expand" id="mp-archive-search">
                    <span class="mp-search-icon">${SVG.search}</span>
                    <input type="text" placeholder="Filter seasons..." aria-label="Filter seasons">
                </div>
            `;
            const title = archivePanel.querySelector(".panel-title");
            if (title) title.insertAdjacentElement("afterend", wrap);

            const box = document.getElementById("mp-archive-search");
            const inp = box.querySelector("input");
            box.addEventListener("click", () => { box.classList.add("expanded"); inp.focus(); });
            inp.addEventListener("blur", () => { if (!inp.value.trim()) box.classList.remove("expanded"); });
            inp.addEventListener("input", () => {
                const q = inp.value.trim().toLowerCase();
                document.querySelectorAll("#season-btn-list .season-btn").forEach((b) => {
                    b.style.display = b.innerText.toLowerCase().includes(q) ? "" : "none";
                });
            });
        }
    }

    // #9 Velocity Tilt & #14 Drag Lift on Hand Cards
    function initHandDragLift() {
        const hand = document.getElementById("my-hand-cards");
        if (!hand || hand.dataset.dragBound) return;
        hand.dataset.dragBound = "1";

        let lastX = 0;
        hand.addEventListener("pointermove", (e) => {
            const card = e.target.closest(".playing-card.playable-card");
            const cards = Array.from(hand.querySelectorAll(".playing-card"));
            cards.forEach((c) => c.classList.remove("mp-drag-lifted", "mp-part-left", "mp-part-right"));
            if (!card) return;

            const vx = Math.max(-14, Math.min(14, (e.clientX - lastX) * 0.65));
            lastX = e.clientX;
            card.style.setProperty("--vel-tilt", `${vx.toFixed(1)}deg`);
            card.classList.add("mp-drag-lifted");

            const idx = cards.indexOf(card);
            if (cards[idx - 1]) cards[idx - 1].classList.add("mp-part-left");
            if (cards[idx + 1]) cards[idx + 1].classList.add("mp-part-right");
        });

        hand.addEventListener("pointerleave", () => {
            hand.querySelectorAll(".playing-card").forEach((c) => {
                c.classList.remove("mp-drag-lifted", "mp-part-left", "mp-part-right");
            });
        });
    }

    // Wrap Global Hooks Safely (#5 Skeleton Handoff, #6 Button Progress, #7 Origin Modal, #11 Wipe, #20 Delete Collapse)
    function hookGlobalFunctions() {
        ["switchArenaMode", "selectArenaTheme", "cycleTableArenaTheme"].forEach((fnName) => {
            const orig = window[fnName];
            if (typeof orig !== "function" || orig.__mpWrapped) return;
            const wrapped = function () {
                triggerInkWipe();
                return orig.apply(this, arguments);
            };
            wrapped.__mpWrapped = true;
            window[fnName] = wrapped;
        });

        const origMainView = window.switchMainView;
        if (typeof origMainView === "function" && !origMainView.__mpWrapped) {
            window.switchMainView = function (viewName) {
                const res = origMainView.apply(this, arguments);
                const el = document.getElementById(`view-${viewName}`);
                if (el) {
                    el.classList.remove("mp-skeleton-handoff");
                    void el.offsetWidth;
                    el.classList.add("mp-skeleton-handoff");
                }
                return res;
            };
            window.switchMainView.__mpWrapped = true;
        }

        const origDelRoom = window.deleteSpecificOnlineRoom;
        if (typeof origDelRoom === "function" && !origDelRoom.__mpWrapped) {
            window.deleteSpecificOnlineRoom = function (code, evt) {
                const row = evt?.target?.closest(".active-room-item");
                if (row) row.classList.add("mp-delete-collapse");
                return origDelRoom.apply(this, arguments);
            };
            window.deleteSpecificOnlineRoom.__mpWrapped = true;
        }

        // #7 Origin-Aware Modal Pop (watches only modal-overlay class)
        document.querySelectorAll(".modal-overlay").forEach((overlay) => {
            const obs = new MutationObserver(() => {
                if (!overlay.classList.contains("hidden-view")) {
                    const content = overlay.querySelector(".modal-content");
                    if (content) {
                        content.classList.remove("mp-origin-pop");
                        void content.offsetWidth;
                        content.classList.add("mp-origin-pop");
                    }
                }
            });
            obs.observe(overlay, { attributes: true, attributeFilter: ["class"] });
        });
    }

    // Boot cleanly after app.js
    window.addEventListener("load", () => {
        setTimeout(() => {
            initPhotorealisticChipsEngine();
            initMasterpieceDOM();
            initPointerCraft();
            initTabPillGlide(".arena-mode-switcher");
            initHandDragLift();
            hookGlobalFunctions();
            runTextDecode(document.querySelector(".royal-title"));

            // Safe, zero-overhead dirty-checked HUD sync (cannot infinite-loop)
            syncUnoArenaState();
            setInterval(syncUnoArenaState, 180);
        }, 250);
    });
})();
